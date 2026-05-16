import request from '../utils/request'

export const adminApi = {
  // 经营大盘
  getDashboard() {
    return request.get('/admin/dashboard')
  },

  // 操作日志
  getLogs(page?: number, size?: number) {
    return request.get('/admin/logs', { params: { page, size } })
  },

  // 打手审核
  getPendingPlayers(page?: number, size?: number) {
    return request.get('/admin/players/pending', { params: { page, size } })
  },

  approvePlayer(id: number, approved: boolean, reason?: string) {
    return request.post(`/admin/players/${id}/approve`, { approved, reason })
  },

  // 订单管理
  getOrders(params?: any) {
    return request.get('/admin/orders', { params })
  },

  // 纠纷处理
  getDisputes(page?: number, size?: number) {
    return request.get('/admin/disputes', { params: { page, size } })
  },

  resolveDispute(id: number, result: string, reason?: string) {
    return request.post(`/admin/disputes/${id}/resolve`, { result, reason })
  },

  // 提现审核
  getWithdrawals(page?: number, size?: number) {
    return request.get('/admin/withdrawals', { params: { page, size } })
  },

  approveWithdrawal(id: number, approved: boolean, reason?: string) {
    return request.post(`/admin/withdrawals/${id}/approve`, { approved, reason })
  },

  // 游戏管理
  getGames() {
    return request.get('/games')
  },

  createGame(data: any) {
    return request.post('/games', data)
  },

  updateGame(id: number, data: any) {
    return request.put(`/games/${id}`, data)
  },

  // 等级管理
  getLevels(gameId?: number) {
    return request.get('/games/' + (gameId || '1') + '/levels')
  },

  createLevel(data: any) {
    return request.post('/admin/levels', data)
  },

  updateLevel(id: number, data: any) {
    return request.put(`/admin/levels/${id}`, data)
  },

  // 用户管理
  getUsers(params?: any) {
    return request.get('/admin/users', { params })
  },

  banUser(id: number, banned: boolean, reason?: string) {
    return request.post(`/admin/users/${id}/ban`, { banned, reason })
  },

  // 评价管理
  getReviews(page?: number, size?: number) {
    return request.get('/reviews', { params: { page, size } })
  },

  deleteReview(id: number) {
    return request.delete(`/reviews/${id}`)
  },

  // 打手管理
  getPlayers(params?: any) {
    return request.get('/admin/players', { params })
  },

  createPlayer(data: any) {
    return request.post('/admin/players', data)
  },

  updatePlayer(id: number, data: any) {
    return request.put(`/admin/players/${id}`, data)
  },

  deletePlayer(id: number) {
    return request.delete(`/admin/players/${id}`)
  },

  // Banner管理
  getBanners(page?: number, size?: number) {
    return request.get('/banners/admin', { params: { page, size } })
  },

  createBanner(data: any) {
    return request.post('/banners', data)
  },

  updateBanner(id: number, data: any) {
    return request.put(`/banners/${id}`, data)
  },

  deleteBanner(id: number) {
    return request.delete(`/banners/${id}`)
  },
}
