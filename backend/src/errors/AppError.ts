// Erro "esperado" da aplicação: carrega o status HTTP a ser devolvido
// e, opcionalmente, os erros de cada campo do formulário.
// Ex.: throw new AppError(404, 'Ideia não encontrada')
export class AppError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}
