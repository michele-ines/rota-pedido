import { ApiError } from '../application/ApiError'
export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
export function text(value: unknown): string {
  if (typeof value !== 'string' || !value.length)
    throw new Error('O servidor retornou dados inválidos.')
  return value
}
export class HttpClient {
  async request(
    path: string,
    method = 'GET',
    body?: unknown,
  ): Promise<unknown> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (method !== 'GET') {
      const token = await this.request('/auth/csrf')
      if (!record(token) || token.headerName !== 'X-CSRF-TOKEN')
        throw new Error('Não foi possível verificar a sessão.')
      headers['X-CSRF-TOKEN'] = text(token.token)
      headers['Content-Type'] = 'application/json'
    }
    let response: Response
    try {
      response = await fetch('/api' + path, {
        method,
        headers,
        credentials: 'same-origin',
        cache: 'no-store',
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(15000),
      })
    } catch {
      throw new Error(
        'Não foi possível conectar ao servidor. Confira sua conexão e tente novamente.',
      )
    }
    const data: unknown =
      response.status === 204 ? null : await response.json().catch(() => null)
    if (!response.ok) {
      const defaults: Record<number, string> = {
        401: 'Sua sessão expirou. Entre novamente.',
        403: 'Sessão de segurança inválida. Tente novamente.',
        409: 'Os dados foram alterados. Atualize a lista.',
        429: 'Muitas tentativas. Aguarde um minuto.',
      }
      const message =
        record(data) &&
        typeof data.detail === 'string' &&
        data.detail.length <= 200
          ? data.detail
          : (defaults[response.status] ??
            'Não foi possível concluir a solicitação.')
      throw new ApiError(response.status, message)
    }
    return data
  }
}
