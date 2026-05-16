<template>
  <div class="page">
    <el-card>
      <template #header>
        <span>打手审核</span>
      </template>

      <el-table :data="players" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column prop="gameName" label="游戏" width="100" />
        <el-table-column prop="title" label="签名" min-width="150" show-overflow-tooltip />
        <el-table-column prop="priceHourly" label="时薪" width="100">
          <template #default="{ row }">
            ¥{{ row.priceHourly }}/小时
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="handleApprove(row.id, true)">通过</el-button>
            <el-button type="danger" size="small" @click="handleApprove(row.id, false)">拒绝</el-button>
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
        @current-change="loadPlayers"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'

const players = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

const loadPlayers = async () => {
  loading.value = true
  try {
    const res = await adminApi.getPendingPlayers(page.value, pageSize.value)
    players.value = res.data?.items || []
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
    await ElMessageBox.confirm(`确定要${action}该打手申请吗？`, '确认')
    await adminApi.approvePlayer(id, approved)
    ElMessage.success(`已${action}`)
    loadPlayers()
  } catch (e) {
    if (e !== 'cancel') console.error('操作失败', e)
  }
}

const viewDetail = (row: any) => {
  ElMessageBox.alert(
    `<div>
      <p><strong>昵称：</strong>${row.nickname}</p>
      <p><strong>游戏：</strong>${row.gameName}</p>
      <p><strong>签名：</strong>${row.title || '无'}</p>
      <p><strong>介绍：</strong>${row.intro || '无'}</p>
      <p><strong>时薪：</strong>¥${row.priceHourly}</p>
      <p><strong>每局：</strong>¥${row.pricePerGame}</p>
    </div>`,
    '打手详情',
    { dangerouslyUseHTMLString: true }
  )
}

const formatTime = (time: string) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  loadPlayers()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
