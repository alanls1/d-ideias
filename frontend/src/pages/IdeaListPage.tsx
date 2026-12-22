import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ideasApi } from '../api/ideas'
import { StatusBadge } from '../components/StatusBadge'
import type { ArchivedFilter, Idea, IdeaFilters, IdeaStatus, SortOption } from '../types/idea'
import { SORT_LABELS, STATUS_LABELS, formatDate, ideaNumber, truncate } from '../utils/format'
import { saveListSearch } from '../utils/listSearch'

// Os filtros ficam na URL (ex.: /?status=APPROVED&sort=oldest).
// Assim dá para recarregar, voltar no navegador ou compartilhar o link sem perder a consulta.
function readFilters(params: URLSearchParams): IdeaFilters {
  return {
    search: params.get('search') ?? '',
    status: (params.get('status') ?? '') as IdeaStatus | '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    archived: (params.get('archived') ?? 'false') as ArchivedFilter,
    sort: (params.get('sort') ?? 'newest') as SortOption,
  }
}

// Guardamos o resultado junto com a consulta que o gerou:
// se a consulta atual for diferente, a nova resposta ainda está chegando.
interface ListResult {
  key: string
  ideas: Idea[]
  error: string | null
}

export function IdeaListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readFilters(searchParams)
  const filtersKey = searchParams.toString()

  const [result, setResult] = useState<ListResult | null>(null)
  const [searchText, setSearchText] = useState(filters.search)

  // Busca as ideias sempre que algum filtro da URL muda
  useEffect(() => {
    let active = true 
    ideasApi
      .list(readFilters(new URLSearchParams(filtersKey)))
      .then((ideas) => active && setResult({ key: filtersKey, ideas, error: null }))
      .catch((e: Error) => active && setResult({ key: filtersKey, ideas: [], error: e.message }))
    return () => {
      active = false
    }
  }, [filtersKey])

  // Lembra os filtros atuais para os links de "Voltar para a lista"
  useEffect(() => {
    saveListSearch(filtersKey)
  }, [filtersKey])

  const loading = result?.key !== filtersKey
  const ideas = result?.ideas ?? [] // enquanto carrega, mostra o resultado anterior (esmaecido)
  const error = loading ? null : (result?.error ?? null)
  const hasFilters = filtersKey !== ''

  // Valor vazio (ou o padrão) remove o parâmetro da URL, para ela ficar limpa
  function updateFilter(name: keyof IdeaFilters, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(name, value)
      else next.delete(name)
      return next
    })
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateFilter('search', searchText.trim())
  }

  function clearFilters() {
    setSearchText('')
    setSearchParams({})
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Ideias</h1>
          <p className="subtitle">Fichas do programa D+Ideias cadastradas pelo setor de Gestão da Qualidade.</p>
        </div>
      </div>

      <div className="card filters">
        <form className="filters__search" role="search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Buscar por nº da ideia, RE ou trecho do texto"
            aria-label="Buscar ideias"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button type="submit" className="button">
            Buscar
          </button>
        </form>

        <div className="filters__grid">
          <label>
            Status
            <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Ficha a partir de
            <input type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} />
          </label>

          <label>
            Ficha até
            <input type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} />
          </label>

          <label>
            Exibir
            <select
              value={filters.archived}
              onChange={(e) => updateFilter('archived', e.target.value === 'false' ? '' : e.target.value)}
            >
              <option value="false">Ativas</option>
              <option value="true">Arquivadas</option>
              <option value="all">Todas</option>
            </select>
          </label>

          <label>
            Ordenar por
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value === 'newest' ? '' : e.target.value)}
            >
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {hasFilters && (
          <button type="button" className="link-button" onClick={clearFilters}>
            Limpar filtros
          </button>
        )}
      </div>

      {error && (
        <p className="alert alert--error" role="alert">
          {error}
        </p>
      )}

      {!error && loading && ideas.length === 0 && <p className="muted">Carregando...</p>}

      {!error && !loading && ideas.length === 0 && (
        <div className="card empty-state">
          {hasFilters ? (
            <p>Nenhuma ideia encontrada com esses filtros.</p>
          ) : (
            <>
              <p>Nenhuma ideia cadastrada ainda.</p>
              <Link to="/ideas/new" className="button">
                Cadastrar a primeira ideia
              </Link>
            </>
          )}
        </div>
      )}

      {!error && ideas.length > 0 && (
        <>
          <p className="result-count">
            {ideas.length} {ideas.length === 1 ? 'ideia encontrada' : 'ideias encontradas'}
          </p>

          <div className={`card table-wrapper${loading ? ' is-loading' : ''}`}>
            <table className="table">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Data da ficha</th>
                  <th>RE do autor</th>
                  <th>O que pode ser melhorado</th>
                  <th>Status</th>
                  <th className="table__number">Comentários</th>
                </tr>
              </thead>
              <tbody>
                {ideas.map((idea) => (
                  <tr
                    key={idea.id}
                    className={idea.archived ? 'row--archived' : undefined}
                    onClick={() => navigate(`/ideas/${idea.id}`)}
                  >
                    <td className="table__id">
                      <Link to={`/ideas/${idea.id}`} onClick={(e) => e.stopPropagation()}>
                        {ideaNumber(idea.id)}
                      </Link>
                    </td>
                    <td>{formatDate(idea.registeredOn)}</td>
                    <td>{idea.authorRegistration}</td>
                    <td>{truncate(idea.whatToImprove)}</td>
                    <td>
                      <div className="tags">
                        <StatusBadge status={idea.status} />
                        {idea.archived && <span className="tag">Arquivada</span>}
                      </div>
                    </td>
                    <td className="table__number">{idea.commentCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
