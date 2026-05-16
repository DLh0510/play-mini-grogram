const { request, getToken } = require('../../utils/request')
const app = getApp()

Page({
  data: {
    theme: 'light',
    mode: 'list', // list | create | detail
    orders: [],
    // 创建订单参数
    playerId: null,
    playerName: '',
    playerPrice: 0,
    playerUnit: '局',
    quantity: 1,
    totalAmount: 0,
    orderType: 1, // 1-立即 2-预约
    remark: ''
  },

  onLoad(options) {
    this.setData({ theme: app.globalData.theme })
    this.applyTheme()
    if (options.playerId) {
      this.setData({
        mode: 'create',
        playerId: options.playerId,
        playerName: decodeURIComponent(options.name || ''),
        playerPrice: Number(options.price) || 0,
        playerUnit: options.unit || '局'
      })
      this.calcTotal()
    } else {
      this.loadOrders()
    }
  },

  onShow() {
    if (this.data.theme !== app.globalData.theme) {
      this.setData({ theme: app.globalData.theme })
      this.applyTheme()
    }
    if (this.data.mode === 'list') {
      this.loadOrders()
    }
  },

  applyTheme() {
    const isLight = this.data.theme === 'light'
    wx.setNavigationBarColor({ frontColor: isLight ? '#000000' : '#ffffff', backgroundColor: isLight ? '#ffffff' : '#0a0a16' })
    wx.setBackgroundColor({ backgroundColor: isLight ? '#f5f5f7' : '#0a0a16' })
  },

  // 加载订单列表
  async loadOrders() {
    const token = getToken()
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    try {
      const res = await request({ url: '/orders?page=1&size=50' })
      const orders = (res.data?.items || []).map(o => ({
        ...o,
        statusText: this.getStatusText(o.status),
        statusClass: this.getStatusClass(o.status)
      }))
      this.setData({ orders, mode: 'list' })
    } catch (e) {
      console.error('加载订单失败', e)
    }
  },

  getStatusText(status) {
    const map = {
      0: '待接单', 1: '已接单', 2: '进行中', 3: '战绩待确认',
      4: '已完成', 5: '已确认', 6: '已结算', 7: '已取消',
      8: '超时取消', 9: '纠纷中', 10: '已退款', 11: '部分退款'
    }
    return map[status] || '未知'
  },

  getStatusClass(status) {
    if (status <= 2) return 'pending'
    if (status >= 3 && status <= 6) return 'success'
    if (status >= 7 && status <= 8) return 'cancelled'
    if (status === 9) return 'dispute'
    return 'info'
  },

  // 计算总价
  calcTotal() {
    const total = this.data.playerPrice * this.data.quantity
    this.setData({ totalAmount: total })
  },

  // 数量变更
  onQuantityChange(e) {
    const val = Math.max(1, Number(e.detail.value) || 1)
    this.setData({ quantity: val })
    this.calcTotal()
  },

  onQuantityMinus() {
    if (this.data.quantity <= 1) return
    this.setData({ quantity: this.data.quantity - 1 })
    this.calcTotal()
  },

  onQuantityPlus() {
    this.setData({ quantity: this.data.quantity + 1 })
    this.calcTotal()
  },

  // 切换下单方式
  onTypeChange(e) {
    this.setData({ orderType: Number(e.currentTarget.dataset.type) })
  },

  // 备注
  onRemarkInput(e) {
    this.setData({ remark: e.detail.value })
  },

  // 提交订单
  async submitOrder() {
    const token = getToken()
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    if (!this.data.playerId) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }

    try {
      const res = await request({
        url: '/orders',
        method: 'POST',
        data: {
          playerId: Number(this.data.playerId),
          gameId: 1, // 默认游戏
          pricingMode: this.data.playerUnit === '小时' ? 1 : 2,
          unitPrice: this.data.playerPrice,
          quantity: this.data.quantity,
          orderType: this.data.orderType,
          remark: this.data.remark
        }
      })

      wx.showToast({ title: '下单成功', icon: 'success' })

      // 模拟支付
      setTimeout(() => {
        this.mockPay(res.data.id)
      }, 1000)
    } catch (e) {
      console.error('下单失败', e)
    }
  },

  // 模拟支付
  async mockPay(orderId) {
    try {
      await request({
        url: '/payment/mock-pay',
        method: 'POST',
        data: { orderId }
      })
      wx.showToast({ title: '支付成功', icon: 'success' })
      setTimeout(() => {
        this.loadOrders()
      }, 1000)
    } catch (e) {
      console.error('支付失败', e)
    }
  },

  // 查看订单详情
  onOrderClick(e) {
    const orderId = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/order/order?orderId=' + orderId })
  },

  // 返回列表
  backToList() {
    this.loadOrders()
  }
})
