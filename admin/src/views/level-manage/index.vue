<template>
  <div class="page">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>等级管理</span>
          <el-button type="primary" @click="showDialog()">新增等级</el-button>
        </div>
      </template>

      <el-table :data="levels" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="等级名称" width="120" />
        <el-table-column prop="minKd" label="最低KD" width="100" />
        <el-table-column prop="minKills" label="最低场均击杀" width="120" />
        <el-table-column prop="minWinRate" label="最低胜率" width="100">
          <template #default="{ row }">{{ row.minWinRate }}%</template>
        </el-table-column>
        <el-table-column prop="priceFloor" label="最低定价" width="100">
          <template #default="{ row }">¥{{ row.priceFloor }}</template>
        </el-table-column>
        <el-table-column prop="priceCeiling" label="最高定价" width="100">
          <template #default="{ row }">¥{{ row.priceCeiling }}</template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑等级' : '新增等级'" width="600px">
      <el-form :model="form" label-width="120px">
        <el-form-item label="等级名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="最低KD">
          <el-input-number v-model="form.minKd" :min="0" :step="0.1" />
        </el-form-item>
        <el-form-item label="最低场均击杀">
          <el-input-number v-model="form.minKills" :min="0" :step="0.1" />
        </el-form-item>
        <el-form-item label="最低胜率%">
          <el-input-number v-model="form.minWinRate" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="最低定价">
          <el-input-number v-model="form.priceFloor" :min="0" />
        </el-form-item>
        <el-form-item label="最高定价">
          <el-input-number v-model="form.priceCeiling" :min="0" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sortOrder" :min="0" />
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

const levels = ref<any[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(0)

const form = reactive({
  name: '',
  minKd: 0,
  minKills: 0,
  minWinRate: 0,
  priceFloor: 0,
  priceCeiling: 0,
  sortOrder: 0,
})

const loadLevels = async () => {
  loading.value = true
  try {
    const res = await adminApi.getLevels()
    levels.value = res.data || []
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
    Object.assign(form, row)
  } else {
    isEdit.value = false
    editId.value = 0
    Object.assign(form, { name: '', minKd: 0, minKills: 0, minWinRate: 0, priceFloor: 0, priceCeiling: 0, sortOrder: 0 })
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value) {
      await adminApi.updateLevel(editId.value, form)
    } else {
      await adminApi.createLevel(form)
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    loadLevels()
  } catch (e) {
    console.error('操作失败', e)
  }
}

onMounted(() => {
  loadLevels()
})
</script>

<style scoped>
.page {
  padding: 0;
}
</style>
