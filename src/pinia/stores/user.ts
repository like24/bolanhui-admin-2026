import { getUserInfo as _getUserInfo, setToken as _setToken, setUserInfo as _setUserInfo, getToken, removeToken, removeUserInfo } from "@@/utils/local-storage"
import { logoutApi } from "@/pages/login/apis"
import { pinia } from "@/pinia"
import { resetRouter } from "@/router"
import { routerConfig } from "@/router/config"
import { useSettingsStore } from "./settings"
import { useTagsViewStore } from "./tags-view"

export const useUserStore = defineStore("user", () => {
  const token = ref<string>(getToken() || "")

  const roles = ref<string[]>([])

  const username = ref<string>("")

  const userInfo = ref<any>(_getUserInfo())

  const tagsViewStore = useTagsViewStore()

  const settingsStore = useSettingsStore()

  // 从 localStorage 恢复角色信息
  if (userInfo.value) {
    username.value = userInfo.value.account
    const roleMap: Record<number, string[]> = {
      1: ["super-admin"],
      2: ["admin"],
      3: ["sub-admin"]
    }
    roles.value = roleMap[userInfo.value.roleType] || routerConfig.defaultRoles
  }

  // 设置 Token
  const setToken = (value: string) => {
    _setToken(value)
    token.value = value
  }

  // 设置用户信息（从登录接口返回）
  const setUserInfo = (data: any) => {
    username.value = data.account
    userInfo.value = data
    _setUserInfo(data)
    const roleMap: Record<number, string[]> = {
      1: ["super-admin"],
      2: ["admin"],
      3: ["sub-admin"]
    }
    roles.value = roleMap[data.roleType] || routerConfig.defaultRoles
  }

  // 模拟角色变化
  const changeRoles = (role: string) => {
    const newToken = `token-${role}`
    token.value = newToken
    _setToken(newToken)
    // 用刷新页面代替重新登录
    location.reload()
  }

  // 登出
  const logout = async () => {
    try {
      await logoutApi()
    } catch {
    }
    removeToken()
    removeUserInfo()
    token.value = ""
    roles.value = []
    userInfo.value = null
    resetRouter()
    resetTagsView()
  }

  // 重置 Token
  const resetToken = () => {
    removeToken()
    removeUserInfo()
    token.value = ""
    roles.value = []
    userInfo.value = null
  }

  // 重置 Visited Views 和 Cached Views
  const resetTagsView = () => {
    if (!settingsStore.cacheTagsView) {
      tagsViewStore.delAllVisitedViews()
      tagsViewStore.delAllCachedViews()
    }
  }

  return { token, roles, username, userInfo, setToken, setUserInfo, changeRoles, logout, resetToken }
})

/**
 * @description 在 SPA 应用中可用于在 pinia 实例被激活前使用 store
 * @description 在 SSR 应用中可用于在 setup 外使用 store
 */
export function useUserStoreOutside() {
  return useUserStore(pinia)
}
