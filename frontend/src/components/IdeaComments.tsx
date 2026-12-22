import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import { ideasApi } from '../api/ideas'
import type { Comment } from '../types/idea'
import { formatDateTime } from '../utils/format'

const REVIEWER_STORAGE_KEY = 'dmais-ideias:reviewer'

interface IdeaCommentsProps {
  ideaId: number
  comments: Comment[]
  onCommentAdded: (comment: Comment) => void
}

// Comentários do avaliador sobre a ideia (ex.: "validado com o supervisor")
export function IdeaComments({ ideaId, comments, onCommentAdded }: IdeaCommentsProps) {
  // Lembra o nome de quem comentou por último, para não precisar digitar toda vez
  const [author, setAuthor] = useState(() => localStorage.getItem(REVIEWER_STORAGE_KEY) ?? '')
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    setErrors({})
    setGeneralError(null)
    try {
      const comment = await ideasApi.addComment(ideaId, { author, content })
      localStorage.setItem(REVIEWER_STORAGE_KEY, comment.author)
      setContent('')
      onCommentAdded(comment)
    } catch (error) {
      if (error instanceof ApiError && error.fields) setErrors(error.fields)
      else setGeneralError(error instanceof Error ? error.message : 'Erro inesperado')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="card comments">
      <h2>Comentários da avaliação ({comments.length})</h2>

      {comments.length === 0 ? (
        <p className="muted">Nenhum comentário ainda.</p>
      ) : (
        <ul className="comments__list">
          {comments.map((comment) => (
            <li key={comment.id} className="comment">
              <div className="comment__header">
                <strong>{comment.author}</strong>
                <time className="muted">{formatDateTime(comment.createdAt)}</time>
              </div>
              <p className="long-text">{comment.content}</p>
            </li>
          ))}
        </ul>
      )}

      <form className="form comments__form" onSubmit={handleSubmit} noValidate>
        {generalError && <p className="alert alert--error">{generalError}</p>}

        <div className={`field${errors.author ? ' field--invalid' : ''}`}>
          <label htmlFor="commentAuthor">Seu nome</label>
          <input
            id="commentAuthor"
            maxLength={100}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            aria-invalid={Boolean(errors.author)}
          />
          {errors.author && <span className="field__error">{errors.author}</span>}
        </div>

        <div className={`field${errors.content ? ' field--invalid' : ''}`}>
          <label htmlFor="commentContent">Comentário</label>
          <textarea
            id="commentContent"
            rows={3}
            maxLength={2000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            aria-invalid={Boolean(errors.content)}
          />
          {errors.content && <span className="field__error">{errors.content}</span>}
        </div>

        <div className="form__actions">
          <button type="submit" className="button" disabled={sending}>
            {sending ? 'Enviando...' : 'Adicionar comentário'}
          </button>
        </div>
      </form>
    </section>
  )
}
