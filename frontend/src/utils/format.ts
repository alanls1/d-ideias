import type { IdeaStatus, SortOption } from '../types/idea'

export const STATUS_LABELS: Record<IdeaStatus, string> = {
  NEW: 'Nova',
  UNDER_REVIEW: 'Em avaliação',
  APPROVED: 'Aprovada',
  REJECTED: 'Reprovada',
}

export const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Cadastro mais recente',
  oldest: 'Cadastro mais antigo',
  registered_desc: 'Data da ficha (mais nova)',
  registered_asc: 'Data da ficha (mais antiga)',
  most_commented: 'Mais comentadas',
}

export const ideaNumber = (id: number) => `Ideia ${id}`

// "2026-11-03" -> "03/11/2026" 
export function formatDate(date: string) {
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year}`
}

// A API devolve data e hora em ISO 8601 (UTC): "2026-11-03T14:30:00.000Z"
export function formatDateTime(value: string) {
  return new Date(value).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

// Data de hoje no formato do <input type="date">: AAAA-MM-DD
export const todayISO = () => new Date().toLocaleDateString('sv-SE')

export function truncate(text: string, limit = 110) {
  return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text
}
