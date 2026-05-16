import request from '../utils/request'

export const authApi = {
  login(phone: string, password: string) {
    return request.post('/auth/phone-login', { phone, password })
  },
}
