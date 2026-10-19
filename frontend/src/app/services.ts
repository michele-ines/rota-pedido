import { Auth } from '../features/auth/application/Auth'
import { HttpAuthGateway } from '../features/auth/infrastructure/HttpAuthGateway'
import { Orders } from '../features/orders/application/Orders'
import { HttpOrderGateway } from '../features/orders/infrastructure/HttpOrderGateway'
import { HttpClient } from '../shared/infrastructure/HttpClient'
const http = new HttpClient()
export const auth = new Auth(new HttpAuthGateway(http))
export const orders = new Orders(new HttpOrderGateway(http))
