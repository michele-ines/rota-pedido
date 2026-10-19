import type {
  AuthGateway,
  Credentials,
  Registration,
  User,
} from '../domain/auth'
import {
  HttpClient,
  record,
  text,
} from '../../../shared/infrastructure/HttpClient'
export function readUser(data: unknown): User {
  if (!record(data)) throw new Error('Dados de usuário inválidos.')
  return { id: text(data.id), name: text(data.name), email: text(data.email) }
}
export class HttpAuthGateway implements AuthGateway {
  private readonly http: HttpClient
  constructor(http: HttpClient) {
    this.http = http
  }
  async me() {
    return readUser(await this.http.request('/auth/me'))
  }
  async register(data: Registration) {
    return readUser(await this.http.request('/auth/register', 'POST', data))
  }
  async login(data: Credentials) {
    return readUser(await this.http.request('/auth/login', 'POST', data))
  }
  async logout() {
    await this.http.request('/auth/logout', 'POST')
  }
}
