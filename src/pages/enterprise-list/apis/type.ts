export interface CreateEnterpriseRequestData {
  name: string
}

export interface EnterpriseInfo {
  id: number
  name: string
  status: number
  createTime: string
}

export interface EnterpriseListParams {
  page?: number
  pageSize?: number
  status?: number
  keyword?: string
}

export interface EnterpriseListResponseData {
  list: EnterpriseInfo[]
  total: number
  page: number
  pageSize: number
}

export interface UpdateEnterpriseRequestData {
  id: number
  name?: string
  status?: number
}

export interface UpdateStatusRequestData {
  id: number
  status: number
}

export type CreateEnterpriseResponseData = ApiResponseData<EnterpriseInfo>
export type EnterpriseListResponse = ApiResponseData<EnterpriseListResponseData>
export type EnterpriseDetailResponseData = ApiResponseData<EnterpriseInfo>
export type UpdateEnterpriseResponseData = ApiResponseData<null>
export type DeleteEnterpriseResponseData = ApiResponseData<null>
export type UpdateStatusResponseData = ApiResponseData<null>
