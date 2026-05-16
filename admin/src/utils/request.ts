import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const BASE_URL = 'http://localhost:3000/api'

const request = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const { data } = response
    if (data.code === 0) {
      return data
    } else if (data.code === 401) {
      removeToken()
      router.push('/login')
      ElMessage.error('登录已过期，请重新登录')
      return Promise.reject(new Error('未登录'))
    } else {
      ElMessage.error(data.message || '请求失败')
      return Promise.reject(new Error(data.message))
    }
  },
  (error) => {
    ElMessage.error('网络错误')
    return Promise.reject(error)
  }
)

export const getToken = (): string => {
  return localStorage.getItem('admin_token') || ''
}

export const setToken = (token: string) => {
  localStorage.setItem('admin_token', token)
}

export const removeToken = () => {
  localStorage.removeItem('admin_token')
}

export default request
