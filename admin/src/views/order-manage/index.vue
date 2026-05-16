<template>
  <div class="page">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>订单管理</span>
          <div style="display: flex; gap: 10px">
            <el-select v-model="statusFilter" placeholder="状态筛选" clearable style="width: 120px">
              <el-option label="待接单" :value="0" />
              <el-option label="已接单" :value="1" />
              <el-option label="进行中" :value="2" />
              <el-option label="已完成" :value="4" />
              <el-option label="已取消" :value="7" />
              <el-option label="纠纷中" :value="9" />
            </el-select>
            <el-button type="primary" @click="loadOrders">搜索</el-button>
          </div>
        </div>
      </template>

      <el-table :data="orders" v-loading="loading" stripe>
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="gameName" label="游戏" width="100" />
        <el-table-column prop="bossName" label="老板" width="100" />
        <el-table-column prop="playerName" label="打手" width="100" />
        <el-table-column label="计费" width="150">
          <template #default="{ row }">
            ¥{{ row.unitPrice }}/{{ row.pricingMode === 1 ? '时' : '局' }} x{{ row.quantity }}
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="金额" width="100">
          <template #default="{ row }">
            <span style="color: #ff6b6b; font-weight: bold">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
        @current-change="loadOrders"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'

const orders = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const statusFilter = ref<number | null>(null)

const loadOrders = async () => {
  loading.value = true
  try {
    const params: any = { page: page.value, size: pageSize.value }
    if (statusFilter.value !== null) params.status = statusFilter.value
    const res = await adminApi.getOrders(params)
    orders.value = res.data?.items || []
    total.value = res.data?.total || 0
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = {
    0: '待接单', 1: '已接单', 2: '进行中', 3: '战绩待确认',
    4: '已完成', 5: '已确认', 6: '已结算', 7: '已取消',
    8: '超时取消', 9: '纠纷中', 10: '已退款', 11: '部分退款',
  }
  return map[status] || '未知'
}

const getStatusType = (status: number) => {
  if (status <= 2) return 'warning'
  if (status >= 3 && status <= 6) return 'success'
  if (status >= 7 && status <= 8) return 'info'
  if (status === 9) return 'danger'
  return 'info'
}

const viewDetail = (row: any) => {
  ElMessageBox.alert(
    `<div>
      <p><strong>订单号：</strong>${row.orderNo}</p>
      <p><strong>游戏：</strong>${row.gameName}</p>
      <p><strong>老板：</strong>${row.bossName}</p>
      <p><strong>打手：</strong>${row.playerName}</p>
      <p><strong>金额：</strong>¥${row.totalAmount}</p>
      <p><strong>状态：</strong>${getStatusText(row.status)}</p>
      <p><strong>下单时间：</strong>${formatTime(row.createdAt)}</p>
      <p><strong>备注：</strong>${row.remark || '无'}</p>
    </div>`,
    '订单详情',
    { dangerouslyUseHTMLString: true }
  )
}

const formatTime = (time: string) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
