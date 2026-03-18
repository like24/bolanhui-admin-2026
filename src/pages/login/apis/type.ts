export interface LoginRequestData {
  /** 账号（手机号或邮箱） */
  account: string
  /** 密码 */
  password: string
}

export interface UserInfo {
  id: number
  account: string
  roleType: number
  status: number
  createTime: string
}

export type LoginResponseData = ApiResponseData<{
  token: string
  user: UserInfo
}>

export type UserInfoResponseData = ApiResponseData<UserInfo>
