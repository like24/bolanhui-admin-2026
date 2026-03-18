# bolanhui 项目 API 接口文档

## 基础信息

- **基础路径**: `http://localhost:3300/api/bolanhui`
- **认证方式**: JWT Token
- **请求头**: `Authorization: Bearer {token}`

---

## 统一登录接口

### 登录

```
POST http://localhost:3300/api/bolanhui/auth/login
```

**请求参数**:

```json
{
  "account": "账号（手机号或邮箱）",
  "password": "密码"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "account": "superadmin@bolanhui.com",
      "roleType": 1,
      "status": 1,
      "createTime": "2024-01-01 00:00:00"
    }
  }
}
```

### 登出

```
POST http://localhost:3300/api/bolanhui/auth/logout
```

**请求头**: 需要携带 Token

### 获取用户信息

```
GET http://localhost:3300/api/bolanhui/auth/userInfo
```

**请求头**: 需要携带 Token

---

## 超管接口

所有超管接口都需要超管权限（roleType = 1）

### 创建管理员

```
POST http://localhost:3300/api/bolanhui/super-admin/admins
```

**请求参数**:

```json
{
  "account": "管理员账号",
  "password": "管理员密码"
}
```

### 获取管理员列表

```
GET http://localhost:3300/api/bolanhui/super-admin/admins
```

**查询参数**:

- `page`: 页码（默认1）
- `pageSize`: 每页数量（默认10）
- `status`: 状态（0-禁用，1-启用）
- `keyword`: 搜索关键词

### 获取管理员详情

```
GET http://localhost:3300/api/bolanhui/super-admin/admins/detail
```

**请求参数**:

```json
{
  "id": "管理员ID"
}
```

### 更新管理员

```
POST http://localhost:3300/api/bolanhui/super-admin/admins/update
```

**请求参数**:

```json
{
  "id": "管理员ID",
  "account": "管理员账号",
  "status": 1
}
```

### 删除管理员

```
POST http://localhost:3300/api/bolanhui/super-admin/admins/delete
```

**请求参数**:

```json
{
  "id": "管理员ID"
}
```

### 更新管理员状态

```
POST http://localhost:3300/api/bolanhui/super-admin/admins/updateStatus
```

**请求参数**:

```json
{
  "id": "管理员ID",
  "status": 1
}
```

### 重置管理员密码

```
POST http://localhost:3300/api/bolanhui/super-admin/admins/resetPassword
```

**请求参数**:

```json
{
  "id": "管理员ID",
  "password": "新密码"
}
```

### 导出管理员数据（预留）

```
GET http://localhost:3300/api/bolanhui/super-admin/admins/export
```

### 获取统计数据

```
GET http://localhost:3300/api/bolanhui/super-admin/statistics
```

**响应示例**:

```json
{
  "code": 200,
  "message": "获取统计数据成功",
  "data": {
    "adminCount": 10,
    "enterpriseCount": 20,
    "subAdminCount": 50
  }
}
```

---

## 管理员接口

所有管理员接口都需要管理员权限（roleType = 1 或 2）

### 企业管理

#### 创建企业

```
POST http://localhost:3300/api/bolanhui/admin/enterprises
```

**请求参数**:

```json
{
  "name": "企业名称"
}
```

#### 获取企业列表

```
GET http://localhost:3300/api/bolanhui/admin/enterprises
```

**查询参数**:

- `page`: 页码（默认1）
- `pageSize`: 每页数量（默认10）
- `status`: 状态（0-禁用，1-启用）
- `keyword`: 搜索关键词

#### 获取企业详情

```
GET http://localhost:3300/api/bolanhui/admin/enterprises/detail
```

**请求参数**:

```json
{
  "id": "企业ID"
}
```

#### 更新企业

```
POST http://localhost:3300/api/bolanhui/admin/enterprises/update
```

**请求参数**:

```json
{
  "id": "企业ID",
  "name": "企业名称",
  "status": 1
}
```

#### 删除企业

```
POST http://localhost:3300/api/bolanhui/admin/enterprises/delete
```

**请求参数**:

```json
{
  "id": "企业ID"
}
```

#### 更新企业状态

```
POST http://localhost:3300/api/bolanhui/admin/enterprises/updateStatus
```

**请求参数**:

```json
{
  "id": "企业ID",
  "status": 1
}
```

#### 导出企业数据（预留）

```
GET http://localhost:3300/api/bolanhui/admin/enterprises/export
```

### 子管理员管理

#### 创建子管理员

```
POST http://localhost:3300/api/bolanhui/admin/sub-admins
```

**请求参数**:

```json
{
  "account": "子管理员账号",
  "password": "子管理员密码",
  "enterpriseId": "企业ID"
}
```

#### 获取子管理员列表

```
GET http://localhost:3300/api/bolanhui/admin/sub-admins
```

**查询参数**:

- `page`: 页码（默认1）
- `pageSize`: 每页数量（默认10）
- `status`: 状态（0-禁用，1-启用）
- `keyword`: 搜索关键词
- `enterpriseId`: 企业ID

#### 获取子管理员详情

```
GET http://localhost:3300/api/bolanhui/admin/sub-admins/detail
```

**请求参数**:

```json
{
  "id": "子管理员ID"
}
```

#### 更新子管理员

```
POST http://localhost:3300/api/bolanhui/admin/sub-admins/update
```

**请求参数**:

```json
{
  "id": "子管理员ID",
  "account": "子管理员账号",
  "status": 1,
  "enterpriseId": "企业ID"
}
```

#### 删除子管理员

```
POST http://localhost:3300/api/bolanhui/admin/sub-admins/delete
```

**请求参数**:

```json
{
  "id": "子管理员ID"
}
```

#### 更新子管理员状态

```
POST http://localhost:3300/api/bolanhui/admin/sub-admins/updateStatus
```

**请求参数**:

```json
{
  "id": "子管理员ID",
  "status": 1
}
```

#### 重置子管理员密码

```
POST http://localhost:3300/api/bolanhui/admin/sub-admins/resetPassword
```

**请求参数**:

```json
{
  "id": "子管理员ID",
  "password": "新密码"
}
```

### 获取统计数据

```
GET http://localhost:3300/api/bolanhui/admin/statistics
```

**响应示例**:

```json
{
  "code": 200,
  "message": "获取统计数据成功",
  "data": {
    "enterpriseCount": 20,
    "subAdminCount": 50
  }
}
```

---

## 子管理员接口

所有子管理员接口都需要子管理员权限（roleType = 3）

### 修改密码

```
POST http://localhost:3300/api/bolanhui/sub-admin/changePassword
```

**请求参数**:

```json
{
  "oldPassword": "旧密码",
  "newPassword": "新密码"
}
```

### 获取个人信息

```
GET http://localhost:3300/api/bolanhui/sub-admin/profile
```

### 获取企业信息

```
GET http://localhost:3300/api/bolanhui/sub-admin/enterprise
```

---

## 错误码说明

| 错误码 | 说明             |
| ------ | ---------------- |
| 200    | 成功             |
| 401    | 未认证或认证失败 |
| 403    | 权限不足         |
| 1001   | 账号或密码错误   |
| 1002   | 账号已被禁用     |
| 2001   | 账号已存在       |
| 2002   | 管理员不存在     |
| 3001   | 企业名称已存在   |
| 3002   | 企业不存在       |
| 4001   | 旧密码错误       |
| 4002   | 未关联企业       |

---

## 注意事项

1. 所有需要认证的接口（除了登录接口）都需要在请求头中携带 Token
2. Token 有效期为 7 天
3. 分页查询默认每页返回 10 条数据
4. 所有删除操作都是软删除（is_del = 1）
5. 密码使用 bcrypt 加密存储
