// Guarda os filtros da listagem para os links de "Voltar" não perderem a busca.
// sessionStorage = memória da aba: some ao fechar a aba.
const STORAGE_KEY = 'dmais-ideias:list-search'

export function saveListSearch(search: string) {
  sessionStorage.setItem(STORAGE_KEY, search)
}

// Endereço da listagem com os últimos filtros usados ("/?status=NEW", por exemplo)
export function listPath() {
  const search = sessionStorage.getItem(STORAGE_KEY)
  return search ? `/?${search}` : '/'
}
