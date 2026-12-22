export class ApiError extends Error {
  status: number
  fields?: Record<string, string>

  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

export async function request<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor. A API está rodando?')
  }

  const data = await response.json().catch(() => null)

  // fetch NÃO lança erro em 400/404/500, precisamos verificar manualmente
  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500 ? 'Não foi possível falar com o servidor. A API está rodando?' : 'Erro inesperado'
    throw new ApiError(response.status, data?.error ?? fallbackMessage, data?.fields)
  }

  return data as T
}
