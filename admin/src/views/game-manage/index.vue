<template>
  <div class="page">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>游戏管理</span>
          <el-button type="primary" @click="showDialog()">新增游戏</el-button>
        </div>
      </template>

      <el-table :data="games" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="游戏名称" width="150" />
        <el-table-column prop="dataSource" label="数据源" width="100">
          <template #default="{ row }">
            <el-tag>{{ row.dataSource }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '上线' : '下线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑游戏' : '新增游戏'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="游戏名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="数据源">
          <el-select v-model="form.dataSource">
            <el-option label="手动录入" value="manual" />
            <el-option label="API" value="api" />
            <el-option label="OCR" value="ocr" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { adminApi } from '../../api/admin'

const games = ref<any[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(0)

const form = reactive({
  name: '',
  dataSource: 'manual',
  sortOrder: 0,
  status: 1,
})

const loadGames = async () => {
  loading.value = true
  try {
    const res = await adminApi.getGames()
    games.value = res.data || []
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

const showDialog = (row?: any) => {
  if (row) {
    isEdit.value = true
    editId.value = row.id
    form.name = row.name
    form.dataSource = row.dataSource
    form.sortOrder = row.sortOrder
    form.status = row.status
  } else {
    isEdit.value = false
    editId.value = 0
    form.name = ''
    form.dataSource = 'manual'
    form.sortOrder = 0
    form.status = 1
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value) {
      await adminApi.updateGame(editId.value, form)
    } else {
      await adminApi.createGame(form)
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    loadGames()
  } catch (e) {
    console.error('操作失败', e)
  }
}

onMounted(() => {
  loadGames()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
