import type * as Auth from "./type"
import { request } from "@/http/axios"

/** 登录并返回 Token */
export function loginApi(data: Auth.LoginRequestData) {
  return request<Auth.LoginResponseData>({
    url: "/auth/login",
    method: "post",
    data
  })
}

/** 登出 */
export function logoutApi() {
  return request({
    url: "/auth/logout",
    method: "post"
  })
}
