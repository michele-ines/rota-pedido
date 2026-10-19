import type { AuthGateway, Credentials, Registration } from '../domain/auth'
export class Auth {
  private readonly gateway: AuthGateway
  constructor(gateway: AuthGateway) {
    this.gateway = gateway
  }
  me() {
    return this.gateway.me()
  }
  async register(data: Registration) {
    if (
      data.name.trim().length < 2 ||
      data.password.length < 12 ||
      new TextEncoder().encode(data.password).length > 72
    ) {
      throw new Error(
        'Informe um nome válido e uma senha com pelo menos 12 caracteres e até 72 bytes.',
      )
    }
    await this.gateway.register(data)
    return this.gateway.login({ email: data.email, password: data.password })
  }
  login(data: Credentials) {
    return this.gateway.login(data)
  }
  logout() {
    return this.gateway.logout()
  }
}
