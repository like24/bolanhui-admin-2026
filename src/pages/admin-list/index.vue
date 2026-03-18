<script lang="ts" setup>
import type { FormRules } from "element-plus"
import type { AdminInfo, CreateAdminRequestData, GetAdminListRequestData } from "./apis/type"
import { useUserStore } from "@/pinia/stores/user"
import { createAdminApi, getAdminListApi } from "./apis"

const userStore = useUserStore()

const loading = ref(false)

const dialogVisible = ref(false)

const adminFormRef = useTemplateRef("adminFormRef")

const adminFormData: CreateAdminRequestData = reactive({
  account: "",
  password: ""
})

const adminFormRules: FormRules = {
  account: [
    { required: true, message: "请输入账号", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" }
  ]
}

const adminList = ref<AdminInfo[]>([])

const total = ref(0)

const currentPage = ref(1)

const pageSize = ref(10)

const searchKeyword = ref("")

const statusFilter = ref<number | null>(null)

function handleOpenDialog() {
  dialogVisible.value = true
}

function handleCloseDialog() {
  dialogVisible.value = false
  adminFormData.account = ""
  adminFormData.password = ""
}

function handleCreate() {
  adminFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true
    createAdminApi(adminFormData).then(() => {
      ElMessage.success("创建管理员成功")
      handleCloseDialog()
      handleLoadAdmins()
    }).finally(() => {
      loading.value = false
    })
  })
}

function handleLoadAdmins() {
  const params: GetAdminListRequestData = {
    page: currentPage.value,
    pageSize: pageSize.value,
    keyword: searchKeyword.value || undefined,
    status: statusFilter.value || undefined
  }
  loading.value = true
  getAdminListApi(params).then((response) => {
    adminList.value = response.data.list
    total.value = response.data.total
  }).finally(() => {
    loading.value = false
  })
}

function handleSearch() {
  currentPage.value = 1
  handleLoadAdmins()
}

function handleStatusChange() {
  currentPage.value = 1
  handleLoadAdmins()
}

function handlePageChange(page: number) {
  currentPage.value = page
  handleLoadAdmins()
}

function handleSizeChange(size: number) {
  pageSize.value = size
  currentPage.value = 1
  handleLoadAdmins()
}

handleLoadAdmins()
</script>

<template>
  <div class="admin-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>管理员列表</span>
          <el-button v-if="userStore.roles.includes('super-admin')" type="primary" @click="handleOpenDialog">
            添加管理员
          </el-button>
        </div>
      </template>
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索账号"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="width: 120px; margin-left: 10px"
          @change="handleStatusChange"
        >
          <el-option label="全部" value="" />
          <el-option label="正常" :value="1" />
          <el-option label="禁用" :value="0" />
        </el-select>
        <el-button type="primary" @click="handleSearch">
          搜索
        </el-button>
      </div>
      <el-table v-loading="loading" :data="adminList" border>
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
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" title="创建管理员" width="500px" :close-on-click-modal="false">
      <el-form ref="adminFormRef" :model="adminFormData" :rules="adminFormRules" label-width="80px">
        <el-form-item label="账号" prop="account">
          <el-input
            v-model.trim="adminFormData.account"
            placeholder="请输入账号"
            clearable
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model.trim="adminFormData.password"
            type="password"
            placeholder="请输入密码"
            show-password
            clearable
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCloseDialog">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleCreate">
          创建
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.admin-list-container {
  padding: 20px;
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: bold;
  }
  .search-bar {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
  }
  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
}
</style>
