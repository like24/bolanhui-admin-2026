export interface CreateAdminRequestData {
  account: string
  password: string
}

export interface AdminInfo {
  id: number
  account: string
  status: number
  createTime: string
}

export interface GetAdminListRequestData {
  page?: number
  pageSize?: number
  status?: number | string | undefined
  keyword?: string
}

export type CreateAdminResponseData = ApiResponseData<null>

export type GetAdminListResponseData = ApiResponseData<{
  list: AdminInfo[]
  total: number
  page: number
  pageSize: number
}>
