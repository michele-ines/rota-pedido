export type User = Readonly<{ id: string; name: string; email: string }>
export type Credentials = Readonly<{ email: string; password: string }>
export type Registration = Credentials & Readonly<{ name: string }>
export interface AuthGateway {
  me(): Promise<User>
  register(data: Registration): Promise<User>
  login(data: Credentials): Promise<User>
  logout(): Promise<void>
}
