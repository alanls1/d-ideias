import { request } from './client'
import type { Comment, CommentInput, Idea, IdeaDetails, IdeaFilters, IdeaInput, IdeaStatus } from '../types/idea'

export const ideasApi = {
  list(filters: Partial<IdeaFilters>) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value)
    }
    const query = params.toString()
    return request<Idea[]>(`/ideas${query ? `?${query}` : ''}`)
  },

  findById: (id: number | string) => request<IdeaDetails>(`/ideas/${id}`),

  create: (data: IdeaInput) => request<IdeaDetails>('/ideas', { method: 'POST', body: data }),

  update: (id: number | string, data: IdeaInput) =>
    request<IdeaDetails>(`/ideas/${id}`, { method: 'PUT', body: data }),

  updateStatus: (id: number, status: IdeaStatus) =>
    request<IdeaDetails>(`/ideas/${id}/status`, { method: 'PATCH', body: { status } }),

  setArchived: (id: number, archived: boolean) =>
    request<IdeaDetails>(`/ideas/${id}/archive`, { method: 'PATCH', body: { archived } }),

  addComment: (id: number, comment: CommentInput) =>
    request<Comment>(`/ideas/${id}/comments`, { method: 'POST', body: comment }),
}
