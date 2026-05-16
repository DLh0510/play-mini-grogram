<template>
  <div class="page">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>Banner管理</span>
          <el-button type="primary" @click="showDialog()">新增Banner</el-button>
        </div>
      </template>

      <el-table :data="banners" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="图片" width="160">
          <template #default="{ row }">
            <el-image :src="row.imageUrl" style="width: 120px; height: 60px" fit="cover" v-if="row.imageUrl" />
            <span v-else style="color: #999">无图片</span>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" width="150" />
        <el-table-column prop="linkType" label="跳转类型" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.linkType === 'page'" type="success">小程序页面</el-tag>
            <el-tag v-else-if="row.linkType === 'url'" type="warning">外部链接</el-tag>
            <el-tag v-else type="info">不跳转</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="linkUrl" label="跳转地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '上线' : '下线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 16px; text-align: right">
        <el-pagination
          v-model:current-page="page"
          :page-size="size"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="loadBanners"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑Banner' : '新增Banner'" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="标题">
          <el-input v-model="form.title" placeholder="Banner标题" />
        </el-form-item>
        <el-form-item label="图片">
          <div style="display: flex; gap: 12px; align-items: flex-start">
            <el-image
              v-if="form.imageUrl"
              :src="form.imageUrl"
              style="width: 200px; height: 100px"
              fit="cover"
            />
            <div>
              <el-upload
                :action="uploadUrl"
                :headers="uploadHeaders"
                :show-file-list="false"
                :on-success="handleUploadSuccess"
                accept="image/*"
              >
                <el-button size="small">上传图片</el-button>
              </el-upload>
              <el-input v-model="form.imageUrl" placeholder="或直接输入图片URL" style="margin-top: 8px" />
            </div>
          </div>
        </el-form-item>
        <el-form-item label="跳转类型">
          <el-select v-model="form.linkType">
            <el-option label="不跳转" value="none" />
            <el-option label="小程序页面" value="page" />
            <el-option label="外部链接" value="url" />
          </el-select>
        </el-form-item>
        <el-form-item label="跳转地址" v-if="form.linkType !== 'none'">
          <el-input v-model="form.linkUrl" :placeholder="form.linkType === 'page' ? '如: /pages/game/game?id=1' : '如: https://example.com'" />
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
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'
import { getToken } from '../../utils/request'

const banners = ref<any[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(0)
const page = ref(1)
const size = 20
const total = ref(0)

const uploadUrl = computed(() => (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api') + '/upload/single')
const uploadHeaders = computed(() => ({
  Authorization: 'Bearer ' + getToken(),
}))

const form = reactive({
  title: '',
  imageUrl: '',
  linkType: 'none',
  linkUrl: '',
  sortOrder: 0,
  status: 1,
})

const loadBanners = async () => {
  loading.value = true
  try {
    const res = await adminApi.getBanners(page.value - 1, size)
    banners.value = res.data?.items || []
    total.value = res.data?.total || 0
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

const handleUploadSuccess = (res: any) => {
  if (res?.data?.url) {
    form.imageUrl = res.data.url
    ElMessage.success('上传成功')
  }
}

const showDialog = (row?: any) => {
  if (row) {
    isEdit.value = true
    editId.value = row.id
    form.title = row.title
    form.imageUrl = row.imageUrl
    form.linkType = row.linkType || 'none'
    form.linkUrl = row.linkUrl || ''
    form.sortOrder = row.sortOrder
    form.status = row.status
  } else {
    isEdit.value = false
    editId.value = 0
    form.title = ''
    form.imageUrl = ''
    form.linkType = 'none'
    form.linkUrl = ''
    form.sortOrder = 0
    form.status = 1
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.title) return ElMessage.warning('请输入标题')
  if (!form.imageUrl) return ElMessage.warning('请上传图片')

  try {
    if (isEdit.value) {
      await adminApi.updateBanner(editId.value, form)
    } else {
      await adminApi.createBanner(form)
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    loadBanners()
  } catch (e) {
    console.error('操作失败', e)
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定删除该Banner？', '提示', { type: 'warning' })
    await adminApi.deleteBanner(row.id)
    ElMessage.success('删除成功')
    loadBanners()
  } catch (e) {
    // 取消
  }
}

onMounted(() => {
  loadBanners()
})
</script>

<style scoped>
.page { padding: 0; }
</style>
