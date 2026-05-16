import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '../utils/request'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login.vue'),
    },
    {
      path: '/',
      component: () => import('../views/layout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/dashboard/index.vue'),
          meta: { title: '经营大盘' },
        },
        {
          path: 'player-audit',
          name: 'PlayerAudit',
          component: () => import('../views/player-audit/index.vue'),
          meta: { title: '打手审核' },
        },
        {
          path: 'player-manage',
          name: 'PlayerManage',
          component: () => import('../views/player-manage/index.vue'),
          meta: { title: '打手管理' },
        },
        {
          path: 'order-manage',
          name: 'OrderManage',
          component: () => import('../views/order-manage/index.vue'),
          meta: { title: '订单管理' },
        },
        {
          path: 'dispute',
          name: 'Dispute',
          component: () => import('../views/dispute/index.vue'),
          meta: { title: '纠纷处理' },
        },
        {
          path: 'withdraw',
          name: 'Withdraw',
          component: () => import('../views/withdraw/index.vue'),
          meta: { title: '提现审核' },
        },
        {
          path: 'game-manage',
          name: 'GameManage',
          component: () => import('../views/game-manage/index.vue'),
          meta: { title: '游戏管理' },
        },
        {
          path: 'level-manage',
          name: 'LevelManage',
          component: () => import('../views/level-manage/index.vue'),
          meta: { title: '等级管理' },
        },
        {
          path: 'user-manage',
          name: 'UserManage',
          component: () => import('../views/user-manage/index.vue'),
          meta: { title: '用户管理' },
        },
        {
          path: 'review-manage',
          name: 'ReviewManage',
          component: () => import('../views/review-manage/index.vue'),
          meta: { title: '评价管理' },
        },
        {
          path: 'system-log',
          name: 'SystemLog',
          component: () => import('../views/system-log/index.vue'),
          meta: { title: '操作日志' },
        },
        {
          path: 'banner-manage',
          name: 'BannerManage',
          component: () => import('../views/banner-manage/index.vue'),
          meta: { title: 'Banner管理' },
        },
      ],
    },
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = getToken()
  if (to.path === '/login') {
    next()
  } else if (!token) {
    next('/login')
  } else {
    next()
  }
})

export default router
