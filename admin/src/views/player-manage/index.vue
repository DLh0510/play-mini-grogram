<template>
  <div class="page">
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>打手管理</span>
          <el-button type="primary" @click="showDialog()">新增打手</el-button>
        </div>
      </template>

      <!-- 筛选 -->
      <div style="margin-bottom: 16px; display: flex; gap: 12px">
        <el-select v-model="filterStatus" placeholder="状态筛选" clearable style="width: 120px" @change="loadPlayers">
          <el-option label="待审核" :value="0" />
          <el-option label="已通过" :value="1" />
          <el-option label="已拒绝" :value="2" />
          <el-option label="暂停接单" :value="3" />
        </el-select>
        <el-select v-model="filterGameId" placeholder="游戏筛选" clearable style="width: 150px" @change="loadPlayers">
          <el-option v-for="g in games" :key="g.id" :label="g.name" :value="g.id" />
        </el-select>
      </div>

      <el-table :data="players" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column label="游戏" width="120">
          <template #default="{ row }">
            {{ gameName(row.gameId) }}
          </template>
        </el-table-column>
        <el-table-column prop="title" label="签名" width="150" show-overflow-tooltip />
        <el-table-column label="价格" width="150">
          <template #default="{ row }">
            <div v-if="row.priceHourly">时薪 ¥{{ row.priceHourly }}</div>
            <div v-if="row.pricePerGame">每局 ¥{{ row.pricePerGame }}</div>
          </template>
        </el-table-column>
        <el-table-column label="数据" width="150">
          <template #default="{ row }">
            <div>KD: {{ row.avgKd }} | 击杀: {{ row.avgKills }}</div>
            <div>胜率: {{ row.winRate }}% | 好评: {{ row.goodRate }}%</div>
          </template>
        </el-table-column>
        <el-table-column prop="totalOrders" label="总单数" width="80" />
        <el-table-column label="在线" width="80">
          <template #default="{ row }">
            <el-tag :type="row.onlineStatus === 1 ? 'success' : 'info'" size="small">
              {{ row.onlineStatus === 1 ? '在线' : '离线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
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
          @current-change="loadPlayers"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑打手' : '新增打手'" width="650px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="用户ID" v-if="!isEdit">
          <el-input-number v-model="form.userId" :min="1" placeholder="关联的用户ID" />
        </el-form-item>
        <el-form-item label="游戏">
          <el-select v-model="form.gameId" placeholder="选择游戏">
            <el-option v-for="g in games" :key="g.id" :label="g.name" :value="Number(g.id)" />
          </el-select>
        </el-form-item>
        <el-form-item label="等级">
          <el-select v-model="form.levelId" placeholder="选择等级" clearable>
            <el-option v-for="l in levels" :key="l.id" :label="l.name" :value="Number(l.id)" />
          </el-select>
        </el-form-item>
        <el-form-item label="个人签名">
          <el-input v-model="form.title" placeholder="如：钢枪猛男，带飞全场" />
        </el-form-item>
        <el-form-item label="个人介绍">
          <el-input v-model="form.intro" type="textarea" :rows="3" placeholder="详细介绍自己的游戏经历..." />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="时薪(元)">
              <el-input-number v-model="form.priceHourly" :min="0" :precision="2" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="每局(元)">
              <el-input-number v-model="form.pricePerGame" :min="0" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="计费模式">
          <el-radio-group v-model="form.pricingMode">
            <el-radio :value="1">按时</el-radio>
            <el-radio :value="2">按局</el-radio>
            <el-radio :value="3">都支持</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="KD">
              <el-input-number v-model="form.avgKd" :min="0" :precision="2" :step="0.1" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="场均击杀">
              <el-input-number v-model="form.avgKills" :min="0" :precision="1" :step="0.5" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="胜率(%)">
              <el-input-number v-model="form.winRate" :min="0" :max="100" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-select v-model="form.status">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
            <el-option label="暂停接单" :value="3" />
          </el-select>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '../../api/admin'

const players = ref<any[]>([])
const games = ref<any[]>([])
const levels = ref<any[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(0)
const page = ref(1)
const size = 20
const total = ref(0)
const filterStatus = ref<number | undefined>(undefined)
const filterGameId = ref<number | undefined>(undefined)

const form = reactive({
  userId: undefined as number | undefined,
  gameId: undefined as number | undefined,
  levelId: undefined as number | undefined,
  title: '',
  intro: '',
  priceHourly: 0,
  pricePerGame: 0,
  pricingMode: 3,
  avgKd: 0,
  avgKills: 0,
  winRate: 0,
  status: 1,
})

const statusText = (s: number) => ['待审核', '已通过', '已拒绝', '暂停接单'][s] || '未知'
const statusType = (s: number) => ['warning', 'success', 'danger', 'info'][s] || 'info'
const gameName = (id: number) => games.value.find((g: any) => Number(g.id) === id)?.name || id

const loadGames = async () => {
  try {
    const res = await adminApi.getGames()
    games.value = res.data || []
  } catch (e) { /* ignore */ }
}

const loadLevels = async () => {
  try {
    const res = await adminApi.getLevels()
    levels.value = res.data || []
  } catch (e) { /* ignore */ }
}

const loadPlayers = async () => {
  loading.value = true
  try {
    const params: any = { page: page.value, size }
    if (filterStatus.value !== undefined) params.status = filterStatus.value
    if (filterGameId.value !== undefined) params.gameId = filterGameId.value
    const res = await adminApi.getPlayers(params)
    players.value = res.data?.items || []
    total.value = res.data?.total || 0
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
    form.userId = row.userId
    form.gameId = row.gameId
    form.levelId = row.levelId
    form.title = row.title || ''
    form.intro = row.intro || ''
    form.priceHourly = row.priceHourly
    form.pricePerGame = row.pricePerGame
    form.pricingMode = row.pricingMode
    form.avgKd = row.avgKd
    form.avgKills = row.avgKills
    form.winRate = row.winRate
    form.status = row.status
  } else {
    isEdit.value = false
    editId.value = 0
    form.userId = undefined
    form.gameId = undefined
    form.levelId = undefined
    form.title = ''
    form.intro = ''
    form.priceHourly = 0
    form.pricePerGame = 0
    form.pricingMode = 3
    form.avgKd = 0
    form.avgKills = 0
    form.winRate = 0
    form.status = 1
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.gameId) return ElMessage.warning('请选择游戏')
  if (!isEdit.value && !form.userId) return ElMessage.warning('请输入用户ID')

  try {
    if (isEdit.value) {
      await adminApi.updatePlayer(editId.value, form)
    } else {
      await adminApi.createPlayer(form)
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    loadPlayers()
  } catch (e) {
    console.error('操作失败', e)
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定删除该打手？删除后该用户将恢复为老板角色。', '提示', { type: 'warning' })
    await adminApi.deletePlayer(row.id)
    ElMessage.success('删除成功')
    loadPlayers()
  } catch (e) {
    // 取消
  }
}

onMounted(() => {
  loadGames()
  loadLevels()
  loadPlayers()
})
</script>

<style scoped>
.page { padding: 0; }
</style>
