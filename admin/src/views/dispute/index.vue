<template>
  <div class="page">
    <el-card>
      <template #header>
        <span>纠纷处理</span>
      </template>

      <el-table :data="disputes" v-loading="loading" stripe>
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="bossName" label="老板" width="100" />
        <el-table-column prop="playerName" label="打手" width="100" />
        <el-table-column prop="totalAmount" label="金额" width="100">
          <template #default="{ row }">
            <span style="color: #ff6b6b; font-weight: bold">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="handleResolve(row.id, 'player')">判打手胜</el-button>
            <el-button type="warning" size="small" @click="handleResolve(row.id, 'boss')">判老板胜</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
        @current-change="loadDisputes"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'

const disputes = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

const loadDisputes = async () => {
  loading.value = true
  try {
    const res = await adminApi.getDisputes(page.value, pageSize.value)
    disputes.value = res.data?.items || []
    total.value = res.data?.total || 0
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

const handleResolve = async (id: number, result: string) => {
  const text = result === 'player' ? '判打手胜（不退款）' : '判老板胜（全额退款）'
  try {
    await ElMessageBox.confirm(`确定要${text}吗？`, '确认处理')
    await adminApi.resolveDispute(id, result)
    ElMessage.success('已处理')
    loadDisputes()
  } catch (e) {
    if (e !== 'cancel') console.error('处理失败', e)
  }
}

const formatTime = (time: string) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  loadDisputes()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
