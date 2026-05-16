App({
  globalData: {
    theme: wx.getStorageSync('app_theme') || 'light' // 'dark' | 'light'
  },
  switchTheme(theme) {
    this.globalData.theme = theme
    wx.setStorageSync('app_theme', theme)
    this.applyTabBarTheme(theme)
  },
  onLaunch() {
    this.applyTabBarTheme(this.globalData.theme)
  },
  applyTabBarTheme(theme) {
    if (theme === 'light') {
      wx.setTabBarStyle({
        color: '#999999',
        selectedColor: '#3b82f6',
        backgroundColor: '#ffffff',
        borderStyle: 'white'
      })
    } else {
      wx.setTabBarStyle({
        color: '#6a6a8a',
        selectedColor: '#a78bfa',
        backgroundColor: '#0a0a16',
        borderStyle: 'black'
      })
    }
  }
})
