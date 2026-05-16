const { request } = require('../../utils/request')

const app = getApp()

Page({
  data: {
    theme: 'dark',
    // 默认Banner（DeepSeek设计，后台未配置时使用）
    defaultBanners: [
      { id: -1, tag: '🔥 热门活动', title: '新用户首单\n立减50%', sub: '限时优惠 · 不容错过', emoji: '🎮', theme: 'purple', linkType: 'none', linkUrl: '' },
      { id: -2, tag: '🏆 大神招募', title: '成为陪玩大神\n月入过万', sub: '立即申请 · 快速审核', emoji: '👑', theme: 'pink', linkType: 'page', linkUrl: '/pages/game/game' },
      { id: -3, tag: '💎 会员特权', title: 'VIP专属\n折扣再升级', sub: '开通即享 · 超值权益', emoji: '💎', theme: 'cyan', linkType: 'none', linkUrl: '' }
    ],
    banners: [],
    useDefault: true,
    bannerIndex: 0,
    categories: [],
    tabs: ['推荐'],
    currentTab: 0,
    currentGameId: null,
    players: [],
    ranks: []
  },

  onLoad() {
    this.setData({ theme: app.globalData.theme })
    this.applyTheme()
    this.loadBanners()
    this.loadGames()
    this.loadPlayers()
  },

  onShow() {
    // 每次显示刷新主题
    if (this.data.theme !== app.globalData.theme) {
      this.setData({ theme: app.globalData.theme })
      this.applyTheme()
    }
  },

  applyTheme() {
    const isLight = this.data.theme === 'light'
    wx.setNavigationBarColor({
      frontColor: isLight ? '#000000' : '#ffffff',
      backgroundColor: isLight ? '#ffffff' : '#0a0a16'
    })
    wx.setBackgroundColor({
      backgroundColor: isLight ? '#f5f5f7' : '#0a0a16'
    })
  },

  // 加载Banner
  async loadBanners() {
    try {
      const res = await request({ url: '/banners' })
      const banners = (res.data || []).map(b => ({
        id: b.id,
        title: b.title,
        imageUrl: b.imageUrl,
        linkType: b.linkType,
        linkUrl: b.linkUrl
      }))
      if (banners.length > 0) {
        this.setData({ banners, useDefault: false })
      } else {
        this.setData({ banners: [], useDefault: true })
      }
    } catch (e) {
      console.error('加载Banner失败', e)
      this.setData({ banners: [], useDefault: true })
    }
  },

  // Banner切换
  onBannerChange(e) {
    this.setData({ bannerIndex: e.detail.current })
  },

  // Banner点击
  onBannerTap(e) {
    const item = e.currentTarget.dataset.item
    if (!item) return
    if (item.linkType === 'page' && item.linkUrl) {
      wx.navigateTo({ url: item.linkUrl })
    } else if (item.linkType === 'url' && item.linkUrl) {
      wx.setClipboardData({
        data: item.linkUrl,
        success: () => wx.showToast({ title: '链接已复制', icon: 'none' })
      })
    }
  },

  // 加载游戏列表
  async loadGames() {
    try {
      const res = await request({ url: '/games' })
      const games = res.data || []
      const categories = games.map(g => ({
        name: g.name,
        icon: g.name === '和平精英' ? '🎯' : g.name === '三角洲行动' ? '🔫' : g.name === 'PUBG' ? '🎖️' : g.name === '穿越火线' ? '💥' : '🎮',
        color: g.name === '和平精英' ? 'linear-gradient(135deg,#00b894,#1dd1a1)' : g.name === '三角洲行动' ? 'linear-gradient(135deg,#0984e3,#74b9ff)' : 'linear-gradient(135deg,#6c5ce7,#a29bfe)',
        hot: g.sortOrder <= 2
      }))
      categories.push({ name: '更多', icon: '➕', color: 'linear-gradient(135deg,#636e72,#b2bec3)', hot: false })

      const tabs = ['推荐', ...games.map(g => g.name)]

      this.setData({ categories, tabs })
    } catch (e) {
      console.error('加载游戏失败', e)
    }
  },

  // 加载打手列表
  async loadPlayers(gameId) {
    try {
      const params = { page: 1, size: 20 }
      if (gameId) params.gameId = gameId

      const queryString = Object.keys(params).map(k => k + '=' + params[k]).join('&')
      const res = await request({ url: '/players?' + queryString })
      const items = res.data?.items || []

      const colors = ['#ff6b6b', '#6c5ce7', '#00b894', '#0984e3', '#fd79a8', '#f59e0b', '#10b981', '#8b5cf6']

      const players = items.map((p, i) => ({
        id: p.id,
        userId: p.userId,
        name: p.user?.nickname || '匿名',
        level: p.levelId ? 'Lv.' + p.levelId : '未评级',
        game: '游戏ID: ' + p.gameId,
        price: p.priceHourly || p.pricePerGame || 0,
        unit: p.pricingMode === 1 ? '小时' : '局',
        rating: p.goodRate ? (p.goodRate / 20).toFixed(1) : '5.0',
        orders: p.totalOrders || 0,
        winrate: p.winRate ? p.winRate + '%' : '0%',
        online: p.onlineStatus === 1 ? 'on' : 'off',
        tags: ['技术好', '态度好'],
        color: colors[i % colors.length],
        badge: p.totalOrders > 100 ? 'vip' : 'new',
        liked: false,
        avatarUrl: p.user?.avatarUrl
      }))

      // 排行榜取前4
      const ranks = players.slice(0, 4).map((p, i) => ({
        name: p.name,
        desc: p.game,
        price: p.price,
        emoji: i === 0 ? '👑' : i === 1 ? '⚡' : i === 2 ? '🌙' : '✨',
        cls: i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''
      }))

      this.setData({ players, ranks })
    } catch (e) {
      console.error('加载打手失败', e)
    }
  },

  // 切换游戏标签
  onTabChange(e) {
    const idx = e.currentTarget.dataset.idx
    this.setData({ currentTab: idx })
    if (idx === 0) {
      this.setData({ currentGameId: null })
      this.loadPlayers()
    } else {
      // 根据游戏名找到游戏ID
      const gameName = this.data.tabs[idx]
      request({ url: '/games' }).then(res => {
        const game = (res.data || []).find(g => g.name === gameName)
        if (game) {
          this.setData({ currentGameId: game.id })
          this.loadPlayers(game.id)
        }
      })
    }
  },

  // 收藏
  onFav(e) {
    const idx = e.currentTarget.dataset.idx
    const key = `players[${idx}].liked`
    this.setData({ [key]: !this.data.players[idx].liked })
    wx.showToast({ title: this.data.players[idx].liked ? '已收藏' : '取消收藏', icon: 'none' })
  },

  // 下单
  onOrder(e) {
    const p = this.data.players[e.currentTarget.dataset.idx]
    if (p.online === 'off') return wx.showToast({ title: p.name + ' 当前离线', icon: 'none' })
    wx.navigateTo({ url: '/pages/order/order?playerId=' + p.id + '&name=' + p.name + '&price=' + p.price + '&unit=' + p.unit })
  },

  // 快速匹配
  onQuickMatch() {
    if (this.data.players.length === 0) return wx.showToast({ title: '暂无在线打手', icon: 'none' })
    const onlinePlayers = this.data.players.filter(p => p.online === 'on')
    if (onlinePlayers.length === 0) return wx.showToast({ title: '暂无在线打手', icon: 'none' })
    const p = onlinePlayers[Math.floor(Math.random() * onlinePlayers.length)]
    wx.showLoading({ title: '正在匹配...' })
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '匹配成功：' + p.name, icon: 'none' })
    }, 1500)
  },

  // 点击分类
  onCateClick(e) {
    const name = e.currentTarget.dataset.name
    if (name === '更多') return wx.showToast({ title: '更多游戏即将上线', icon: 'none' })
    const idx = this.data.tabs.indexOf(name)
    if (idx >= 0) {
      this.onTabChange({ currentTarget: { dataset: { idx } } })
    }
  },

  // 搜索
  onSearch() {
    wx.showToast({ title: '搜索功能开发中', icon: 'none' })
  },

  // 消息
  onMessage() {
    wx.showToast({ title: '消息功能开发中', icon: 'none' })
  }
})
