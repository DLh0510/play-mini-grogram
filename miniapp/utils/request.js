const BASE_URL = 'http://localhost:3000/api'

const getToken = () => wx.getStorageSync('token') || ''
const setToken = (token) => wx.setStorageSync('token', token)
const removeToken = () => wx.removeStorageSync('token')

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = getToken()
    const header = {
      'Content-Type': 'application/json',
      ...(options.header || {})
    }
    if (token) header['Authorization'] = 'Bearer ' + token

    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data,
      header,
      success(res) {
        const data = res.data
        if (data.code === 0) {
          resolve(data)
        } else if (data.code === 401) {
          removeToken()
          wx.navigateTo({ url: '/pages/mine/mine' })
          reject(new Error('未登录'))
        } else {
          wx.showToast({ title: data.message || '请求失败', icon: 'none' })
          reject(new Error(data.message))
        }
      },
      fail(err) {
        wx.showToast({ title: '网络错误', icon: 'none' })
        reject(err)
      }
    })
  })
}

module.exports = { request, getToken, setToken, removeToken }
