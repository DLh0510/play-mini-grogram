const { request } = require('../../utils/request')
const app = getApp()

Page({
  data: {
    theme: 'light',
    games: [],
    currentGameId: null,
    levels: [],
    players: []
  },

  onLoad() {
    this.setData({ theme: app.globalData.theme })
    this.applyTheme()
    this.loadGames()
  },

  onShow() {
    if (this.data.theme !== app.globalData.theme) {
      this.setData({ theme: app.globalData.theme })
      this.applyTheme()
    }
  },

  applyTheme() {
    const isLight = this.data.theme === 'light'
    wx.setNavigationBarColor({ frontColor: isLight ? '#000000' : '#ffffff', backgroundColor: isLight ? '#ffffff' : '#0a0a16' })
    wx.setBackgroundColor({ backgroundColor: isLight ? '#f5f5f7' : '#0a0a16' })
  },

  async loadGames() {
    try {
      const res = await request({ url: '/games' })
      const games = res.data || []
      const gameIcons = {
        '和平精英': '🎯',
        '三角洲行动': '🔫',
        'PUBG': '🎖️',
        '穿越火线': '💥',
        '使命召唤': '🎮'
      }
      const gameColors = {
        '和平精英': '#00b894',
        '三角洲行动': '#0984e3',
        'PUBG': '#6c5ce7',
        '穿越火线': '#e17055',
        '使命召唤': '#fdcb6e'
      }
      games.forEach(g => {
        g.icon = gameIcons[g.name] || '🎮'
        g.color = gameColors[g.name] || '#636e72'
      })
      this.setData({ games })
      if (games.length > 0) {
        this.selectGame(games[0].id)
      }
    } catch (e) {
      console.error('加载游戏失败', e)
    }
  },

  async selectGame(gameId) {
    this.setData({ currentGameId: gameId })
    try {
      const res = await request({ url: '/games/' + gameId + '/levels' })
      this.setData({ levels: res.data || [] })
    } catch (e) {
      console.error('加载等级失败', e)
    }
    this.loadPlayers(gameId)
  },

  async loadPlayers(gameId) {
    try {
      const res = await request({ url: '/players?gameId=' + gameId + '&page=1&size=20' })
      const items = res.data?.items || []
      const colors = ['#ff6b6b', '#6c5ce7', '#00b894', '#0984e3', '#fd79a8', '#f59e0b']
      const players = items.map((p, i) => ({
        id: p.id,
        name: p.user?.nickname || '匿名',
        level: p.levelId ? 'Lv.' + p.levelId : '未评级',
        price: p.priceHourly || p.pricePerGame || 0,
        unit: p.pricingMode === 1 ? '小时' : '局',
        rating: p.goodRate ? (p.goodRate / 20).toFixed(1) : '5.0',
        orders: p.totalOrders || 0,
        winrate: p.winRate ? p.winRate + '%' : '0%',
        online: p.onlineStatus === 1 ? 'on' : 'off',
        color: colors[i % colors.length]
      }))
      this.setData({ players })
    } catch (e) {
      console.error('加载打手失败', e)
    }
  },

  onGameClick(e) {
    const gameId = e.currentTarget.dataset.id
    this.selectGame(gameId)
  },

  onPlayerClick(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/order/order?playerId=' + id })
  }
})
