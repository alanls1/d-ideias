// Tipos que espelham o que a API devolve.
// Se a API mudar um campo, o TypeScript aponta todos os lugares afetados.

export type IdeaStatus = 'NEW' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'

export type SortOption = 'newest' | 'oldest' | 'registered_desc' | 'registered_asc' | 'most_commented'

export type ArchivedFilter = 'false' | 'true' | 'all'

// Campos da ficha em papel: o que o avaliador digita
export interface IdeaInput {
  authorRegistration: string
  whatToImprove: string
  currentProcess: string
  howToImprove: string
  expectedBenefit: string
  registeredOn: string // AAAA-MM-DD
}

export interface Idea extends IdeaInput {
  id: number
  status: IdeaStatus
  archived: boolean
  commentCount: number
  createdAt: string
  updatedAt: string // na criação, é igual ao createdAt
}

export interface Comment {
  id: number
  author: string
  content: string
  createdAt: string
}

export interface IdeaDetails extends Idea {
  comments: Comment[]
}

export interface CommentInput {
  author: string
  content: string
}

export interface IdeaFilters {
  search: string
  status: IdeaStatus | ''
  from: string
  to: string
  archived: ArchivedFilter
  sort: SortOption
}
