<script lang="ts" setup>
import type { FormRules } from "element-plus"
import type { CreateEnterpriseRequestData, EnterpriseInfo } from "./apis/type"
import { useUserStore } from "@/pinia/stores/user"
import { createEnterpriseApi, deleteEnterpriseApi, getEnterpriseListApi } from "./apis"

const router = useRouter()

const userStore = useUserStore()

const loading = ref(false)

const tableData = ref<EnterpriseInfo[]>([])

const total = ref(0)

const currentPage = ref(1)

const pageSize = ref(10)

const keyword = ref("")

const status = ref<number>()

const dialogVisible = ref(false)

const dialogTitle = ref("")

const dialogFormRef = useTemplateRef("dialogFormRef")

const dialogLoading = ref(false)

const dialogFormData: CreateEnterpriseRequestData = reactive({
  name: ""
})

const dialogFormRules: FormRules = {
  name: [
    { required: true, message: "请输入企业名称", trigger: "blur" }
  ]
}

function fetchData() {
  loading.value = true
  getEnterpriseListApi({
    page: currentPage.value,
    pageSize: pageSize.value,
    keyword: keyword.value,
    status: status.value
  }).then(({ data }) => {
    tableData.value = data.list
    total.value = data.total
  }).finally(() => {
    loading.value = false
  })
}

function handleSearch() {
  currentPage.value = 1
  fetchData()
}

function handleCreateEnterprise() {
  if (!userStore.roles.includes("super-admin") && !userStore.roles.includes("admin")) {
    ElMessage.error("只有超管和管理员可以创建企业")
    return
  }
  dialogTitle.value = "创建企业"
  dialogFormData.name = ""
  dialogVisible.value = true
}

function handleDelete(row: EnterpriseInfo) {
  ElMessageBox.confirm("确定要删除该企业吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    deleteEnterpriseApi(row.id).then(() => {
      ElMessage.success("删除成功")
      fetchData()
    })
  })
}

function handleDialogConfirm() {
  dialogFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    dialogLoading.value = true
    createEnterpriseApi(dialogFormData).then(() => {
      ElMessage.success("创建成功")
      dialogVisible.value = false
      fetchData()
    }).finally(() => {
      dialogLoading.value = false
    })
  })
}

function handleDialogCancel() {
  dialogVisible.value = false
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchData()
}

fetchData()
</script>

<template>
  <div class="enterprise-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>企业列表</span>
          <el-button type="primary" @click="handleCreateEnterprise">
            创建企业
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="{ keyword, status }">
        <el-form-item label="关键词">
          <el-input v-model="keyword" placeholder="请输入关键词" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="status" placeholder="请选择状态" clearable @change="handleSearch">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            搜索
          </el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="name" label="企业名称" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button v-if="userStore.roles.includes('super-admin') || userStore.roles.includes('admin')" type="primary" link @click="router.push(`/sub-admin-list?enterpriseId=${row.id}`)">
              增加子管理员
            </el-button>
            <el-button v-if="userStore.roles.includes('super-admin')" type="danger" link @click="handleDelete(row)">
              删除企业
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handlePageChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="dialogFormRef" :model="dialogFormData" :rules="dialogFormRules" label-width="100px">
        <el-form-item label="企业名称" prop="name">
          <el-input v-model.trim="dialogFormData.name" placeholder="请输入企业名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="dialogLoading" @click="handleDialogConfirm">
            确定
          </el-button>
          <el-button @click="handleDialogCancel">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.enterprise-list-container {
  padding: 20px;
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
