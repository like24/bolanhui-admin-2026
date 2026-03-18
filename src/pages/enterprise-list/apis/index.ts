import type * as Enterprise from "./type"
import { request } from "@/http/axios"

/** 创建企业 */
export function createEnterpriseApi(data: Enterprise.CreateEnterpriseRequestData) {
  return request<Enterprise.CreateEnterpriseResponseData>({
    url: "/admin/enterprises",
    method: "post",
    data
  })
}

/** 获取企业列表 */
export function getEnterpriseListApi(params: Enterprise.EnterpriseListParams) {
  return request<Enterprise.EnterpriseListResponse>({
    url: "/admin/enterprises",
    method: "get",
    params
  })
}

/** 获取企业详情 */
export function getEnterpriseDetailApi(id: number) {
  return request<Enterprise.EnterpriseDetailResponseData>({
    url: "/admin/enterprises/detail",
    method: "get",
    data: { id }
  })
}

/** 更新企业 */
export function updateEnterpriseApi(data: Enterprise.UpdateEnterpriseRequestData) {
  return request<Enterprise.UpdateEnterpriseResponseData>({
    url: "/admin/enterprises/update",
    method: "post",
    data
  })
}

/** 删除企业 */
export function deleteEnterpriseApi(id: number) {
  return request<Enterprise.DeleteEnterpriseResponseData>({
    url: "/admin/enterprises/delete",
    method: "post",
    data: { id }
  })
}

/** 更新企业状态 */
export function updateEnterpriseStatusApi(data: Enterprise.UpdateStatusRequestData) {
  return request<Enterprise.UpdateStatusResponseData>({
    url: "/admin/enterprises/updateStatus",
    method: "post",
    data
  })
}
