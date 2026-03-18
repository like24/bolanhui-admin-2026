import type * as Admin from "./type"
import { request } from "@/http/axios"

export function createAdminApi(data: Admin.CreateAdminRequestData) {
  return request<Admin.CreateAdminResponseData>({
    url: "/super-admin/admins",
    method: "post",
    data
  })
}

export function getAdminListApi(params: Admin.GetAdminListRequestData) {
  return request<Admin.GetAdminListResponseData>({
    url: "/super-admin/admins",
    method: "get",
    params
  })
}
