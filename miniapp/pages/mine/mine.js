const { request, getToken, setToken, removeToken } = require('../../utils/request')
const app = getApp()

Page({
  data: {
    theme: 'dark',
    isLoggedIn: false,
    userInfo: null,
    menuItems: [
      { icon: '📋', title: '我的订单', page: '/pages/order/order' },
      { icon: '💰', title: '我的钱包', action: 'wallet' },
      { icon: '💬', title: '消息通知', action: 'message' },
      { icon: '🎮', title: '申请成为打手', action: 'apply' },
      { icon: '⚙️', title: '设置', action: 'settings' }
    ]
  },

  onLoad() {
    this.setData({ theme: app.globalData.theme })
    this.applyTheme()
    this.checkLogin()
  },

  onShow() {
    this.setData({ theme: app.globalData.theme })
    this.applyTheme()
    this.checkLogin()
  },

  applyTheme() {
    const isLight = this.data.theme === 'light'
    wx.setNavigationBarColor({ frontColor: isLight ? '#000000' : '#ffffff', backgroundColor: isLight ? '#ffffff' : '#0a0a16' })
    wx.setBackgroundColor({ backgroundColor: isLight ? '#f5f5f7' : '#0a0a16' })
  },

  checkLogin() {
    const token = getToken()
    if (token) {
      this.loadUserInfo()
    } else {
      this.setData({ isLoggedIn: false, userInfo: null })
    }
  },

  async loadUserInfo() {
    try {
      const res = await request({ url: '/user/profile' })
      this.setData({
        isLoggedIn: true,
        userInfo: res.data
      })
    } catch (e) {
      console.error('加载用户信息失败', e)
    }
  },

  // 微信登录
  async onLogin() {
    wx.showLoading({ title: '登录中...' })
    try {
      // MVP: 用随机code模拟登录
      const code = 'wx-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
      const res = await request({
        url: '/auth/wx-login',
        method: 'POST',
        data: { code }
      })
      setToken(res.data.token)
      this.setData({
        isLoggedIn: true,
        userInfo: res.data.user
      })
      wx.showToast({ title: '登录成功', icon: 'success' })
    } catch (e) {
      console.error('登录失败', e)
    } finally {
      wx.hideLoading()
    }
  },

  // 退出登录
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录？',
      success: (res) => {
        if (res.confirm) {
          removeToken()
          this.setData({ isLoggedIn: false, userInfo: null })
          wx.showToast({ title: '已退出', icon: 'none' })
        }
      }
    })
  },

  // 菜单点击
  onMenuClick(e) {
    const item = e.currentTarget.dataset.item
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    if (item.page) {
      wx.navigateTo({ url: item.page })
    } else if (item.action === 'wallet') {
      wx.showToast({ title: '钱包功能开发中', icon: 'none' })
    } else if (item.action === 'message') {
      wx.showToast({ title: '消息功能开发中', icon: 'none' })
    } else if (item.action === 'apply') {
      wx.showToast({ title: '申请功能开发中', icon: 'none' })
    } else if (item.action === 'settings') {
      wx.showToast({ title: '设置功能开发中', icon: 'none' })
    }
  },

  onSwitchTheme() {
    const newTheme = this.data.theme === 'dark' ? 'light' : 'dark'
    app.switchTheme(newTheme)
    this.setData({ theme: newTheme })
    wx.showToast({ title: newTheme === 'dark' ? '已切换深色' : '已切换浅色', icon: 'none' })
  }
})
