<script lang="ts" setup>
const loading = ref(false)

const taskList = ref([])

function handleLoadTasks() {
  loading.value = true
  setTimeout(() => {
    taskList.value = []
    loading.value = false
  }, 1000)
}

handleLoadTasks()
</script>

<template>
  <div class="task-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>任务列表</span>
          <el-button type="primary" @click="handleLoadTasks">
            刷新
          </el-button>
        </div>
      </template>
      <el-table v-loading="loading" :data="taskList" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="任务名称" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'completed' ? 'success' : 'warning'">
              {{ row.status === 'completed' ? '已完成' : '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.task-list-container {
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
