<script lang="ts" setup>
import { useUserStore } from "@/pinia/stores/user"

const userStore = useUserStore()

const loading = ref(false)

const subAdminList = ref([])

function handleLoadSubAdmins() {
  loading.value = true
  setTimeout(() => {
    subAdminList.value = []
    loading.value = false
  }, 1000)
}

handleLoadSubAdmins()
</script>

<template>
  <div class="sub-admin-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>子管理员列表</span>
          <el-button v-if="userStore.roles.includes('super-admin') || userStore.roles.includes('admin')" type="primary" @click="handleLoadSubAdmins">
            刷新
          </el-button>
        </div>
      </template>
      <el-table v-loading="loading" :data="subAdminList" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="account" label="账号" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.sub-admin-list-container {
  padding: 20px;
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: bold;
  }
}
</style>
