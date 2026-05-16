<template>
  <div class="page">
    <el-card>
      <template #header>
        <span>评价管理</span>
      </template>

      <el-table :data="reviews" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="reviewerId" label="评价人ID" width="100" />
        <el-table-column prop="targetId" label="被评价人ID" width="100" />
        <el-table-column prop="rating" label="评分" width="120">
          <template #default="{ row }">
            <span style="color: #ffd700">{{ '★'.repeat(row.rating) }}{{ '☆'.repeat(5 - row.rating) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="评价时间" width="180">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
        @current-change="loadReviews"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'

const reviews = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

const loadReviews = async () => {
  loading.value = true
  try {
    const res = await adminApi.getReviews(page.value, pageSize.value)
    reviews.value = res.data?.items || []
    total.value = res.data?.total || 0
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该评价吗？', '确认')
    await adminApi.deleteReview(id)
    ElMessage.success('已删除')
    loadReviews()
  } catch (e) {
    if (e !== 'cancel') console.error('删除失败', e)
  }
}

const formatTime = (time: string) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  loadReviews()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
