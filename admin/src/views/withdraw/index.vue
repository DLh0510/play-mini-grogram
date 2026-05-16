<template>
  <div class="page">
    <el-card>
      <template #header>
        <span>提现审核</span>
      </template>

      <el-table :data="records" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column prop="amount" label="提现金额" width="120">
          <template #default="{ row }">
            <span style="color: #ff6b6b; font-weight: bold">¥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="fee" label="手续费" width="100">
          <template #default="{ row }">¥{{ row.fee }}</template>
        </el-table-column>
        <el-table-column prop="actualAmount" label="实际到账" width="120">
          <template #default="{ row }">¥{{ row.actualAmount }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'warning' : row.status === 3 ? 'success' : 'info'">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 0">
              <el-button type="success" size="small" @click="handleApprove(row.id, true)">通过</el-button>
              <el-button type="danger" size="small" @click="handleApprove(row.id, false)">拒绝</el-button>
            </template>
            <span v-else style="color: #999">已处理</span>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
        @current-change="loadRecords"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'

const records = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

const loadRecords = async () => {
  loading.value = true
  try {
    const res = await adminApi.getWithdrawals(page.value, pageSize.value)
    records.value = res.data?.items || []
    total.value = res.data?.total || 0
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

const handleApprove = async (id: number, approved: boolean) => {
  const action = approved ? '通过' : '拒绝'
  try {
    await ElMessageBox.confirm(`确定要${action}该提现申请吗？`, '确认')
    await adminApi.approveWithdrawal(id, approved)
    ElMessage.success(`已${action}`)
    loadRecords()
  } catch (e) {
    if (e !== 'cancel') console.error('操作失败', e)
  }
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '待审核', 1: '审核通过', 2: '打款中', 3: '已到账', 4: '已拒绝' }
  return map[status] || '未知'
}

const formatTime = (time: string) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  loadRecords()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
